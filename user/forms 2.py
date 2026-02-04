from allauth.account.forms import LoginForm

from crispy_forms.helper import FormHelper
from django import forms
from allauth.account.forms import SignupForm, LoginForm

from user.choices import SPRINTLENGTH


class SprintChoiceForm(forms.Form):
    sprint = forms.ChoiceField(label="How long are your sprints?", choices=SPRINTLENGTH)

class MyUserLoginForm(LoginForm):
    def __init__(self, *args, **kwargs):
        super(MyUserLoginForm, self).__init__(*args, **kwargs)
        # self.fields['email'] = forms.CharField(required=True, max_length=30, )
        # self.fields['password'] = forms.CharField(required=True, max_length=30, )
        self.fields['username'].widget.attrs['placeholder'] = 'Email'
        # self.fields['password'].widget.attrs['placeholder'] = 'Password'
        self.helper = FormHelper()
        self.helper.form_show_labels = False


class MyUserCreationForm(SignupForm):

    def __init__(self, *args, **kwargs):
        super(MyUserCreationForm, self).__init__(*args, **kwargs)
        self.fields['first_name'] = forms.CharField(required=True, max_length=30, )
        self.fields['last_name'] = forms.CharField(required=True, max_length=30,)
        self.fields['first_name'].widget.attrs['placeholder'] = 'Your First Name'
        self.fields['last_name'].widget.attrs['placeholder'] = 'Your Last Name'
        self.helper = FormHelper()
        self.helper.form_show_labels = False

    def signup(self, request, user):
        print(user)
        user.first_name = self.cleaned_data['first_name']
        user.last_name = self.cleaned_data['last_name']
        user.save()
        return user