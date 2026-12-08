console.log("Users frontend javascript file");

$(function () {
  $(".member-status").on("change", function () {
    const _id = this.id;
    const memberStatus = $(this).val();
    const select = $(this);

    axios
      .post("/admin/user/edit", { _id: _id, memberStatus: memberStatus })
      .then((response) => {
        if (response.data.data) {
          select.blur();
        } else alert("User update failed !!!");
      })
      .catch(() => {
        alert("User update failed !!!");
      });
  });
});