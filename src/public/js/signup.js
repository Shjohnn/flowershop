console.log("Signup frontend javascript file");

$(function () {
  const fileTarget = $(".file-box .upload-hidden");

  fileTarget.on("change", function () {
    const uploadFile = this.files[0];
    if (!uploadFile) return; // user pressed "Cancel" in the file dialog

    const validImage = ["image/jpg", "image/jpeg", "image/png"];
    if (!validImage.includes(uploadFile.type)) {
      alert("Please insert only jpg, jpeg, png");
      return;
    }

    $(".upload-img-frame")
      .attr("src", URL.createObjectURL(uploadFile))
      .addClass("Success");
    $(this).siblings(".upload-name").val(uploadFile.name);
  });
});

function validateSignUpForm() {
  const memberNick = $(".member-nick").val(),
    memberPhone = $(".member-phone").val(),
    memberPassword = $(".member-password").val(),
    confirmPassword = $(".confirm-password").val();

  if (
    memberNick === "" ||
    memberPhone === "" ||
    memberPassword === "" ||
    confirmPassword === ""
  ) {
    alert("Please fill all inputs");
    return false;
  }

  if (memberPassword !== confirmPassword) {
    alert("CHECK PASSWORD");
    return false;
  }

  const memberImage = $(".member-image").get(0)?.files[0];
  if (!memberImage) {
    alert("Please insert image");
    return false;
  }

  return true;
}