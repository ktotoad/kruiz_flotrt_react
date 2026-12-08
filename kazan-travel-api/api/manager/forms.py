"""
Формы панели менеджера для редактирования заявки и всех связанных моделей.
"""
from django import forms
from django.contrib.auth import get_user_model
from django.forms import inlineformset_factory

from order.models import (
    TourOrder,
    OrderPayer,
    OrderTraveler,
    TourOrderDetail,
    TourOrderFlight,
    TourOrderFlightSegment,
    CheckoutService,
)

User = get_user_model()


class TourOrderForm(forms.ModelForm):
    """Заявка на тур: основные поля + способ оформления, M2M услуги."""
    class Meta:
        model = TourOrder
        fields = (
            'user', 'updated_by', 'tour_id', 'currency',
            'date_departure', 'date_return', 'status', 'payment_type',
            'visited_countries',
            'selected_services',
        )
        widgets = {
            'date_departure': forms.DateInput(attrs={'type': 'date'}),
            'date_return': forms.DateInput(attrs={'type': 'date'}),
            'user': forms.Select(attrs={'class': 'form-input'}),
            'updated_by': forms.Select(attrs={'class': 'form-input'}),
            'selected_services': forms.CheckboxSelectMultiple(),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['updated_by'].required = False
        self.fields['updated_by'].queryset = User.objects.order_by('username')
        self.fields['user'].queryset = User.objects.order_by('username')
        self.fields['payment_type'].required = False


class OrderPayerForm(forms.ModelForm):
    """Плательщик заказа."""
    class Meta:
        model = OrderPayer
        exclude = ('tour_order',)
        widgets = {
            'birth_date': forms.DateInput(attrs={'type': 'date'}),
            'passport_issue_date': forms.DateInput(attrs={'type': 'date'}),
            'passport_valid_until': forms.DateInput(attrs={'type': 'date'}),
        }


OrderTravelerFormSet = inlineformset_factory(
    TourOrder,
    OrderTraveler,
    extra=1,
    can_delete=True,
    fields=(
        'position', 'traveler_type', 'gender',
        'last_name', 'first_name', 'birth_date', 'citizenship',
        'phone', 'email', 'address',
        'passport_series_number', 'passport_issue_date',
        'passport_valid_until', 'passport_issued_by',
    ),
    widgets={
        'birth_date': forms.DateInput(attrs={'type': 'date'}),
        'passport_issue_date': forms.DateInput(attrs={'type': 'date'}),
        'passport_valid_until': forms.DateInput(attrs={'type': 'date'}),
    },
)


class TourOrderDetailForm(forms.ModelForm):
    """Данные тура по заявке. Скрыты: departure, hotel, pictures."""
    class Meta:
        model = TourOrderDetail
        exclude = ('tour_order', 'departure', 'hotel', 'pictures')
        widgets = {
            'date': forms.DateInput(attrs={'type': 'date'}),
            'hotel_description': forms.Textarea(attrs={'rows': 4, 'class': 'form-textarea-wide'}),
        }


class TourOrderFlightForm(forms.ModelForm):
    """Вариант перелёта."""
    class Meta:
        model = TourOrderFlight
        exclude = ('tour_order',)
        widgets = {
            'date_forward': forms.DateTimeInput(attrs={'type': 'datetime-local'}),
            'date_backward': forms.DateTimeInput(attrs={'type': 'datetime-local'}),
        }


class TourOrderFlightSegmentForm(forms.ModelForm):
    """Один сегмент перелёта."""
    class Meta:
        model = TourOrderFlightSegment
        exclude = ('tour_order_flight',)


TourOrderFlightSegmentFormSet = inlineformset_factory(
    TourOrderFlight,
    TourOrderFlightSegment,
    form=TourOrderFlightSegmentForm,
    extra=1,
    can_delete=True,
    fields=(
        'position',
        'departure_date', 'departure_time', 'arrival_date', 'arrival_time',
        'departure_place', 'arrival_place',
        'flight_number', 'company_name', 'company_logo', 'baggage',
    ),
)
