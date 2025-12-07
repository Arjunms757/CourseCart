from django.db import models
from django.contrib.auth.models import User
# Create your models here.


class UserDetails(User):
    int_otp = models.IntegerField(blank=True,null=True)
    otp_expiry = models.DateTimeField(blank=True,null=True)
    
    class Meta:
        db_table = "user_details"

class CourseType(models.Model):
    pk_bint_id = models.BigAutoField(primary_key=True)
    vchr_name = models.CharField(max_length=100)
    
    def __str__(self):
        return self.vchr_name
    
    class Meta:
        db_table = "course_type"

class CourseMaster(models.Model):
    pk_bint_id = models.BigAutoField(primary_key=True)
    vchr_name = models.CharField(max_length=100)
    txt_description = models.TextField()
    int_hours = models.IntegerField(blank=False,null=False)
    int_lessons = models.IntegerField(blank=False,null=False)
    fk_type = models.ForeignKey(CourseType,models.DO_NOTHING,blank=True,null=True)
    dbl_amount = models.FloatField(default=0)
    json_details = models.JSONField(default=list)
    int_status = models.IntegerField(blank=False,null=False,default=1) # 1 active, 0 delete
    vchr_img = models.ImageField(upload_to='course_images/', null=True, blank=True)
    
    def __str__(self):
        return self.vchr_name
    
    class Meta:
        db_table = "course_master"
    

class PurchaseDetails(models.Model):
    pk_bint_id = models.BigAutoField(primary_key=True)
    fk_user = models.ForeignKey(User,models.DO_NOTHING,blank=True,null=True,related_name="fk_user_purchase")
    dat_created = models.DateTimeField(blank=True,null=True)
    dat_payment = models.DateTimeField(blank=True,null=True)
    dbl_total = models.FloatField(default=0)
    jsn_cart_id = models.JSONField(default=list)
    vchr_order_id = models.CharField(max_length=200,default='')
    vchr_trnx_id = models.CharField(max_length=200,default='')
    int_status = models.IntegerField(default=0)
    
    class Meta:
        db_table = "purchase_details"
    
class Cart(models.Model):
    pk_bint_id = models.BigAutoField(primary_key=True)
    fk_user = models.ForeignKey(User,models.DO_NOTHING,blank=True,null=True,related_name="fk_user_cart")
    fk_course = models.ForeignKey(CourseMaster,models.DO_NOTHING,blank = True,null=True)
    fk_purchase = models.ForeignKey(PurchaseDetails,models.DO_NOTHING,blank=True,null=True,related_name="fk_user_cart")
    dat_created = models.DateTimeField(blank=True,null=True)
    dat_updated = models.DateTimeField(blank=True,null=True)
    int_status = models.IntegerField(default=0) #0 added to cart, 1 purchased, -1 removed from cart
    
    class Meta:
        db_table = "cart"

