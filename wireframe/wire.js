// Prototype only: show a confirmation instead of sending the enquiry.
document.querySelectorAll('form.enquiry').forEach(function (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var thanks = form.parentElement.querySelector('.thanks');
    if (thanks) thanks.classList.add('show');
  });
});
