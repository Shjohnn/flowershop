console.log("Products frontend javascript file");

$(function () {
  $("#process-btn").on("click", () => {
    $(".product-form").slideToggle(300);
    $("#process-btn").hide();
  });

  $("#cancel-btn").on("click", () => {
    $(".product-form").slideToggle(200);
    $("#process-btn").show();
  });

  $(".new-product-status").on("change", async function () {
    const id = this.id;
    const productStatus = $(this).val();

    try {
      const response = await axios.post(`/admin/product/${id}`, {
        productStatus: productStatus,
      });
      const result = response.data;
      if (result.data) {
        console.log("Product has been updated!");
        $(this).blur();
      } else alert("Product update failed!");
    } catch (err) {
      console.error(err);
      alert("Product update failed!");
    }
  });
});

function validateForm() {
  const productName = $(".product-name").val();
  const productPrice = $(".product-price").val();
  const productLeftCount = $(".product-left-count").val();
  const productCollection = $(".product-collection").val();
  const productSize = $(".product-size").val();
  const productDesc = $(".product-desc").val();
  const productStatus = $(".product-status").val();

  if (
    productName === "" ||
    productPrice === "" ||
    productLeftCount === "" ||
    productCollection === "" ||
    productSize === "" ||
    productDesc === "" ||
    productStatus === ""
  ) {
    alert("Please fill all details");
    return false;
  }
  return true;
}

function previewFileHandler(input, order) {
  const file = input.files[0];
  if (!file) return; // user cancelled the file dialog

  const validImage = ["image/jpg", "image/jpeg", "image/png"];
  if (!validImage.includes(file.type)) {
    alert("Please insert only jpg, jpeg, png");
    input.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = function () {
    $(`#image-section-${order}`).attr("src", reader.result);
  };
  reader.readAsDataURL(file);
}