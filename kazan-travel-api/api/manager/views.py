"""
Представления панели менеджера: список заявок и детальная страница заявки
со всеми связанными моделями на одной странице. Поля редактируемые.
Доступ только для staff-пользователей. Собственный дизайн (без админки).
"""
from django.contrib import messages
from django.contrib.admin.views.decorators import staff_member_required
from django.shortcuts import redirect
from django.utils.decorators import method_decorator
from django.views.generic import ListView, View

from django.contrib.contenttypes.models import ContentType
from django.shortcuts import get_object_or_404, render

from order.models import (
    CruiseOrder,
    OrderPayer,
    TourOrder,
    TourOrderDetail,
    TourOrderFlight,
)
from payment.models import Payment

from .forms import (
    OrderPayerForm,
    OrderTravelerFormSet,
    TourOrderDetailForm,
    TourOrderFlightForm,
    TourOrderFlightSegmentFormSet,
    TourOrderForm,
)


@method_decorator(staff_member_required, name='dispatch')
class TourOrderListView(ListView):
    """
    Список заявок на туры (Туры).
    Колонки: id, tour_id, user, updated_by, status, date_departure, date_return, created_at.
    """
    model = TourOrder
    context_object_name = 'orders'
    template_name = 'manager/order_list.html'
    paginate_by = 25
    ordering = ['-created_at']

    def get_queryset(self):
        return (
            TourOrder.objects
            .select_related('user', 'updated_by')
            .order_by(*self.ordering)
        )


@method_decorator(staff_member_required, name='dispatch')
class CruiseOrderListView(ListView):
    """
    Список заявок на круизы (Круизы). Данные из модели CruiseOrder.
    Колонки: id, cruise_id, user, updated_by, status, date_departure, date_return, created_at.
    """
    model = CruiseOrder
    context_object_name = 'orders'
    template_name = 'manager/cruise_list.html'
    paginate_by = 25
    ordering = ['-created_at']

    def get_queryset(self):
        return (
            CruiseOrder.objects
            .select_related('user', 'updated_by')
            .order_by(*self.ordering)
        )


@method_decorator(staff_member_required, name='dispatch')
class CruiseOrderDetailView(View):
    """
    Детальная страница заявки на круиз (просмотр).
    Заявка, плательщик, участники, данные круиза (detail).
    """
    template_name = 'manager/cruise_detail.html'

    def get(self, request, pk):
        order = get_object_or_404(
            CruiseOrder.objects
            .select_related('user', 'updated_by')
            .prefetch_related(
                'payer_relation',
                'travelers',
                'selected_services',
            ),
            pk=pk,
        )
        detail = getattr(order, 'detail', None)
        payer = order.payer_relation.first()
        travelers = order.travelers.order_by('position', 'pk')
        ct = ContentType.objects.get_for_model(CruiseOrder)
        payments = (
            Payment.objects.filter(
                order_content_type=ct,
                order_object_id=order.pk,
            ).order_by('-created_at')
        )
        context = {
            'order': order,
            'detail': detail,
            'payer': payer,
            'travelers': travelers,
            'selected_services': order.selected_services.order_by('position', 'pk') if order.pk else [],
            'payments': payments,
        }
        return render(request, self.template_name, context)


def _get_order_queryset():
    return (
        TourOrder.objects
        .select_related('user', 'updated_by', 'detail', 'payer', 'flight_item')
        .prefetch_related(
            'travelers',
            'history',
            'history__user',
            'history__order_traveler',
            'selected_services',
            'payments',
            'flight_item__segments',
        )
    )


@method_decorator(staff_member_required, name='dispatch')
class TourOrderDetailView(View):
    """
    Одна страница заявки на тур: все связанные данные в редактируемых формах.
    POST — сохранение всех форм (заявка, плательщик, участники, детали тура,
    перелёт, сегменты перелёта, выбранные услуги). История и оплаты — только просмотр.
    """
    template_name = 'manager/order_detail.html'

    def get_order(self, pk):
        return _get_order_queryset().get(pk=pk)

    def _build_forms(self, request, order):
        """Собирает все формы для заявки (для GET или для повторного отображения с ошибками)."""
        payer = getattr(order, 'payer', None) or None
        detail = getattr(order, 'detail', None) or None
        flight_item = getattr(order, 'flight_item', None) or None

        order_form = TourOrderForm(
            request.POST if request.method == 'POST' else None,
            instance=order,
            prefix='order',
        )
        payer_form = OrderPayerForm(
            request.POST if request.method == 'POST' else None,
            instance=payer if payer else OrderPayer(tour_order=order),
            prefix='payer',
        )
        traveler_formset = OrderTravelerFormSet(
            request.POST if request.method == 'POST' else None,
            instance=order,
            prefix='travelers',
        )
        detail_form = TourOrderDetailForm(
            request.POST if request.method == 'POST' else None,
            instance=detail if detail else TourOrderDetail(tour_order=order),
            prefix='detail',
        )
        flight_form = TourOrderFlightForm(
            request.POST if request.method == 'POST' else None,
            instance=flight_item if flight_item else TourOrderFlight(tour_order=order),
            prefix='flight',
        )
        segment_formset = None
        if flight_item:
            segment_formset = TourOrderFlightSegmentFormSet(
                request.POST if request.method == 'POST' else None,
                instance=flight_item,
                prefix='segments',
            )

        return {
            'order_form': order_form,
            'payer_form': payer_form,
            'traveler_formset': traveler_formset,
            'detail_form': detail_form,
            'flight_form': flight_form,
            'segment_formset': segment_formset,
        }

    def get_context_data(self, order, forms, segment_formset_after_save=None):
        """Контекст шаблона: заявка, формы, история, оплаты (только чтение)."""
        context = {
            'order': order,
            'payer': getattr(order, 'payer', None),
            'travelers': order.travelers.order_by('position', 'pk') if order.pk else [],
            'history': order.history.order_by('-at_time')[:50] if order.pk else [],
            'detail': getattr(order, 'detail', None),
            'flight_item': getattr(order, 'flight_item', None),
            'flight_segments': (
                list(order.flight_item.segments.order_by('position', 'pk'))
                if getattr(order, 'flight_item', None) else []
            ),
            'selected_services': order.selected_services.order_by('position', 'pk') if order.pk else [],
            'payments': order.payments.order_by('-created_at') if order.pk else [],
            **forms,
        }
        if segment_formset_after_save is not None:
            context['segment_formset'] = segment_formset_after_save
        return context

    def get(self, request, pk):
        order = self.get_order(pk)
        forms = self._build_forms(request, order)
        context = self.get_context_data(order, forms)
        return render(request, self.template_name, context)

    def post(self, request, pk):
        order = self.get_order(pk)
        forms = self._build_forms(request, order)
        order_form = forms['order_form']
        payer_form = forms['payer_form']
        traveler_formset = forms['traveler_formset']
        detail_form = forms['detail_form']
        flight_form = forms['flight_form']
        segment_formset = forms.get('segment_formset')

        if not (
            order_form.is_valid()
            and payer_form.is_valid()
            and traveler_formset.is_valid()
            and detail_form.is_valid()
            and flight_form.is_valid()
        ):
            context = self.get_context_data(order, forms)
            return render(request, self.template_name, context)

        order = order_form.save()
        order.updated_by = request.user
        order.save(update_fields=['updated_by'])

        payer_instance = payer_form.instance
        payer_instance.tour_order = order
        payer_form.save()

        traveler_formset.save()

        detail_instance = detail_form.instance
        detail_instance.tour_order = order
        detail_form.save()

        flight_instance = flight_form.instance
        flight_instance.tour_order = order
        flight_instance = flight_form.save()

        segment_formset_after = TourOrderFlightSegmentFormSet(
            request.POST,
            instance=flight_instance,
            prefix='segments',
        )
        if segment_formset_after.is_valid():
            segment_formset_after.save()
        else:
            context = self.get_context_data(order, forms, segment_formset_after_save=segment_formset_after)
            return render(request, self.template_name, context)

        messages.success(request, 'Заявка сохранена.')
        return redirect('manager:tour-order-detail', pk=order.pk)
