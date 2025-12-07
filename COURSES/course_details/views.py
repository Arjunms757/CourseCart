import json,requests,random,pytz
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from django.contrib.auth import authenticate,login
from django.core.mail import send_mail
from django.shortcuts import render,redirect
from django.db.models import Sum
from django.db import transaction
from datetime import datetime,timedelta
from .models import UserDetails,CourseMaster,Cart,PurchaseDetails,CourseType
from COURSES import settings
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils.html import strip_tags
import razorpay
from COURSES.settings import PAYMENT_PASSWORD,PAYMENT_KEY
# Create your views here.

class LoginCheck(APIView):
    permission_classes=[AllowAny]
    def post(self,request):
        try :
        
            str_username = request.data['username']
            ins_user = UserDetails.objects.filter(username = str_username).first()
            
            if ins_user:
                int_otp = random.randint(100000,999999)
                ins_user.int_otp = int_otp
                ins_user.otp_expiry = datetime.now()+timedelta(seconds=60)
                ins_user.save()
                send_email(int_otp,str_username, ins_user.first_name)
                return Response({'status': 1, 'message': 'Success','user_id':ins_user.id})
                    
            return Response({'status': 0, 'reason': 'Invalid username'})
            
        except Exception as e:
            return Response({'status': 0, 'reason': str(e)})



class OTPVerification(APIView):
    permission_classes=[AllowAny]
    def post(self,request):
        try:
            int_user_id = request.data.get('intUserId')
            int_otp = request.data.get('intOtp')
            
            ins_user = UserDetails.objects.filter(id = int_user_id,int_otp = int_otp).first()
            if ins_user:
                if  ins_user.otp_expiry < datetime.now(pytz.utc):
                    return Response({'status':0,'reason':'OTP expired'})
                
                token_json = requests.post(request.scheme+'://'+request.get_host()+'/token/',{'username':ins_user.username,'password':settings.SECRET_KEY})
                token = json.loads(token_json._content.decode("utf-8"))['access']
                
                return Response({'status': 1, 'token': token,'name':ins_user.first_name,'email':ins_user.username})
            
            return Response({'status':0,'reason':'Invalid OTP'})
            
        except Exception as e:
            return Response({'status': 0, 'reason': str(e)})
        
class AddUserApi(APIView):
    permission_classes=[AllowAny]
    def post(self,request):
        try :
            
            with transaction.atomic():
                vchr_email = request.data.get('strEmail')
                vchr_name = request.data.get('strName')
                
                if (UserDetails.objects.filter(username = vchr_email)).exists():
                    return Response({'status': 0, 'reason': 'Email already exists'})
                
                ins_user = UserDetails()
                ins_user.username = vchr_email
                ins_user.first_name = vchr_name
                ins_user.date_joined = datetime.now()
                ins_user.set_password(settings.SECRET_KEY)
                ins_user.save()
                return Response({'status': 1, 'message': 'success'})

        except Exception as e:
            return Response({'status': 0, 'reason': str(e)})
  


class CourseListApi(APIView):
    permission_classes = [AllowAny]
    def get(self,request):
        try :
            lst_data = CourseMaster.objects.filter(int_status = 1).values('pk_bint_id','vchr_name','txt_description','int_hours','int_lessons','dbl_amount','json_details','vchr_img','fk_type__vchr_name')
            lst_type = CourseType.objects.values('vchr_name')
            return Response({'status': 1, 'data': lst_data,'type':lst_type})
                    
        except Exception as e:
            return Response({'status': 0, 'reason': str(e)})



class CartApi(APIView):

    def get(self,request):
        try :
            lst_data = Cart.objects.filter(int_status = 0,fk_user_id = request.user.id).values('fk_course__dbl_amount','fk_course__vchr_name','fk_course__vchr_img','pk_bint_id')
            total_amount = Cart.objects.filter(int_status=0,fk_user_id=request.user.id).aggregate(total=Sum('fk_course__dbl_amount'))['total'] or 0

            return Response({'status': 1, 'data': lst_data,'total_amount':total_amount})
                    
        except Exception as e:
            return Response({'status': 0, 'reason': str(e)})
        
        
    def post(self,request):        
        try :
            with transaction.atomic():
                
                int_course_id = request.data.get('intCourseId')
                ins_cart = Cart.objects.filter(fk_user_id=request.user.id,fk_course_id=int_course_id,int_status__in=[0, 1]).first()

                if ins_cart:
                    str_message = ('Course already purchased' if ins_cart.int_status == 1 else 'Course already exists in cart')
                    
                    return Response({'status': 0, 'reason': str_message})

                Cart.objects.create(fk_course_id = int_course_id,fk_user_id = request.user.id, int_status = 0,dat_created = datetime.now())
                
                return Response({'status': 1, 'message': 'success'})

        except Exception as e:
            return Response({'status': 0, 'reason': str(e)})
        
    def put(self,request):
        try :
            with transaction.atomic():
                int_cart_id = request.data.get('intCartId')
                ins_cart = Cart.objects.get(pk_bint_id = int_cart_id)
                ins_cart.dat_updated = datetime.now()
                ins_cart.int_status = -1
                ins_cart.save()
                
                return Response({'status': 1, 'message': 'success'})

        except Exception as e:
            return Response({'status': 0, 'reason': str(e)})
        


class PurchaseApi(APIView):
    
    def get(self,request):
        try :
            lst_id = list(PurchaseDetails.objects.filter(fk_user_id = request.user.id).values_list('pk_bint_id',flat=True))
            lst_data = Cart.objects.filter(fk_purchase_id__in = lst_id).values('fk_course__vchr_name','fk_course__vchr_img','fk_course__txt_description','fk_purchase__dat_payment__date','fk_course__fk_type__vchr_name')
            return Response({'status': 1, 'data': lst_data})
                    
        except Exception as e:
            return Response({'status': 0, 'reason': str(e)})
        
    def post(self,request):
        try :
            
            with transaction.atomic():
                lst_cart_id = request.data.get('lstCart')
                total_amount = Cart.objects.filter(pk_bint_id__in=lst_cart_id).aggregate(total=Sum('fk_course__dbl_amount'))['total'] or 0
                ins_razorpay = razorpay.Client(auth=(PAYMENT_KEY,PAYMENT_PASSWORD))
                jsn_response = ins_razorpay.order.create(dict(amount=total_amount,currency="INR"))
                jsn_response['name'] = request.user.first_name
                jsn_response['key' ] = PAYMENT_KEY

                PurchaseDetails.objects.create(int_status = 0, fk_user_id = request.user.id,dat_created = datetime.now(),dbl_total = total_amount,vchr_order_id = jsn_response['id'],jsn_cart_id = lst_cart_id)
                return Response({'status': 1, 'order':jsn_response,'name':request.user.first_name,'email':request.user.username,'cart_id':lst_cart_id,'key':PAYMENT_KEY})

        except Exception as e:
            return Response({'status': 0, 'reason': str(e)})


class VerifyPayment(APIView):
    def post(self, request):
        try:
            str_razorpay_order_id = request.data['razorpay_order_id']
            str_razorpay_payment_id = request.data['razorpay_payment_id']
            str_razorpay_signature = request.data['razorpay_signature']

            ins_razorpay = razorpay.Client(auth=('rzp_test_RoeqTWGx7nU0zW', 't8aO0xumDPKp8F44xycLfFCm'))

            data = {
                'razorpay_order_id': str_razorpay_order_id,
                'razorpay_payment_id': str_razorpay_payment_id,
                'razorpay_signature': str_razorpay_signature
            }

            ins_razorpay.utility.verify_payment_signature(data)

            jsn_response = ins_razorpay.payment.fetch(str_razorpay_payment_id)

            if jsn_response.get('status') == 'captured':
                
                ins_purchase = PurchaseDetails.objects.filter(int_status = 0, vchr_order_id = str_razorpay_order_id).first()
                ins_purchase.dat_payment = datetime.now()
                ins_purchase.int_status = 1
                ins_purchase.vchr_trnx_id = str_razorpay_payment_id
                ins_purchase.save()
                    
                Cart.objects.filter(pk_bint_id__in = ins_purchase.jsn_cart_id).update(int_status = 1, dat_updated = datetime.now(),fk_purchase_id = ins_purchase.pk_bint_id)
           

                return Response({"status": 1, "message": "Payment Verified"})
            
            return Response({"status": 0, "reason": "Payment failed"})

        except Exception as e:
            return Response({"status": 0, "reason": str(e)})

        
        
        
def send_email(int_otp,str_mail, str_name):
    str_subject = 'Your One-Time Password (OTP) for Authentication'
    html_message = render_to_string('email_template.html', {'otp': int_otp, 'name': str_name, 'company_name': 'CourseCart'})
    plain_message = strip_tags(html_message)
    str_from_mail = settings.EMAIL_HOST_USER
    lst_recipient = [str_mail]  
    try:
        send_mail(str_subject, plain_message, str_from_mail, lst_recipient, html_message=html_message)
        return True
    except Exception as e:
        return False
    
    