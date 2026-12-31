from django.shortcuts import render

def home(request):
    return render(request, 'portfolio/home.html')
def navbar(request):
    return render(request, 'navbar/navbar.html')