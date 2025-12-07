from django.urls import path
from .views import LoginCheck,AddUserApi,OTPVerification,CourseListApi,CartApi,PurchaseApi,VerifyPayment

urlpatterns = [
    path('login',LoginCheck.as_view(),name="login_check"),
    path('register',AddUserApi.as_view(),name="register"),
    path('otp_verification',OTPVerification.as_view(),name="verification"),
    path('course_list',CourseListApi.as_view(),name="course_list"),
    path('cart',CartApi.as_view(),name="cart"),
    path('purchase',PurchaseApi.as_view(),name="purchase"),
    path('verify_payment',VerifyPayment.as_view(),name="verify_payment"),
]
