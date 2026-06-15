/*
  COMP 4610 GUI I - HW4 Part 1: jQuery Validation Plugin
  Author:  Khaled Abdelrahman
  Email:   khaled_abdelrahman@student.uml.edu

  What changed from HW3:
    - All of HW3's hand-written validation (the old checkNumber / showErrors
      functions) is gone. Validation is now handled entirely by the jQuery
      Validation plugin.
    - Two custom rules are added that the plugin does not ship with:
        * "integer" -> the value must be a whole number (no decimals).
        * "notLess" -> a "maximum" field must be >= its matching "minimum" field.
    - Error messages are customized so each one names the field, says what is
      wrong, and suggests how to fix it.
    - errorPlacement puts each message directly under the field it belongs to,
      so the user is pointed straight at the location of the problem.
    - buildTable() is essentially unchanged from HW3 -- once the data is valid,
      the table is drawn exactly as before.

  Sources used:
    - jQuery Validation plugin docs:        https://jqueryvalidation.org/
    - $.validator.addMethod() docs:         https://jqueryvalidation.org/jQuery.validator.addMethod/
    - errorPlacement option docs:           https://jqueryvalidation.org/validate/
    - MDN Web Docs (document.createElement)
*/

// Allowed range for every value. The assignment requires at least -50..50.
var MIN_ALLOWED = -50;
var MAX_ALLOWED = 50;


$(document).ready(function () {

  /* -------------------------------------------------------------------------
     Custom rule #1: "integer"
     The plugin's built-in "number" rule accepts decimals like 2.5, but a
     multiplication table only makes sense with whole numbers, so we add our
     own rule. It accepts an optional leading minus sign followed by digits.
     this.optional(element) lets the "required" rule report empty boxes first.
     ------------------------------------------------------------------------- */
  $.validator.addMethod("integer", function (value, element) {
    return this.optional(element) || /^-?\d+$/.test(value);
  }, "Please enter a whole number (no decimals).");

  /* -------------------------------------------------------------------------
     Custom rule #2: "notLess"
     Used on the two "maximum" fields. The rule's parameter is the selector of
     the matching "minimum" field. The maximum passes only if it is >= the
     minimum. If either box is not a valid number yet, we return true and let
     the other rules report that problem first, so the user does not get two
     complaints about the same empty/blank box.
     ------------------------------------------------------------------------- */
  $.validator.addMethod("notLess", function (value, element, minSelector) {
    var minVal = parseInt($(minSelector).val(), 10);
    var maxVal = parseInt(value, 10);
    if (isNaN(minVal) || isNaN(maxVal)) {
      return true;
    }
    return maxVal >= minVal;
  }, "This maximum must be greater than or equal to its matching minimum.");


  /* -------------------------------------------------------------------------
     Turn on validation for the form.
     ------------------------------------------------------------------------- */
  $("#rangeForm").validate({

    // The rules for each field, keyed by the input's NAME attribute.
    rules: {
      minCol: { required: true, integer: true, range: [MIN_ALLOWED, MAX_ALLOWED] },
      maxCol: { required: true, integer: true, range: [MIN_ALLOWED, MAX_ALLOWED], notLess: "#minCol" },
      minRow: { required: true, integer: true, range: [MIN_ALLOWED, MAX_ALLOWED] },
      maxRow: { required: true, integer: true, range: [MIN_ALLOWED, MAX_ALLOWED], notLess: "#minRow" }
    },

    // The exact wording shown for each broken rule. Every message names the
    // field, explains what is wrong, and hints at how to fix it.
    messages: {
      minCol: {
        required: "Please enter a Minimum Column Value.",
        integer:  "Minimum Column Value must be a whole number (e.g. -3, 0, 7).",
        range:    "Minimum Column Value must be between " + MIN_ALLOWED + " and " + MAX_ALLOWED + "."
      },
      maxCol: {
        required: "Please enter a Maximum Column Value.",
        integer:  "Maximum Column Value must be a whole number (e.g. -3, 0, 7).",
        range:    "Maximum Column Value must be between " + MIN_ALLOWED + " and " + MAX_ALLOWED + ".",
        notLess:  "Maximum Column Value must be greater than or equal to the Minimum Column Value."
      },
      minRow: {
        required: "Please enter a Minimum Row Value.",
        integer:  "Minimum Row Value must be a whole number (e.g. -3, 0, 7).",
        range:    "Minimum Row Value must be between " + MIN_ALLOWED + " and " + MAX_ALLOWED + "."
      },
      maxRow: {
        required: "Please enter a Maximum Row Value.",
        integer:  "Maximum Row Value must be a whole number (e.g. -3, 0, 7).",
        range:    "Maximum Row Value must be between " + MIN_ALLOWED + " and " + MAX_ALLOWED + ".",
        notLess:  "Maximum Row Value must be greater than or equal to the Minimum Row Value."
      }
    },

    // Put each error message inside its own field's .field box, right under the
    // input, so the message sits exactly where the mistake is.
    errorElement: "div",
    errorPlacement: function (error, element) {
      error.addClass("field-error");
      error.appendTo(element.closest(".field"));
    },

    // Outline the actual input red while it is invalid, and remove that when it
    // becomes valid, for an extra visual cue about where the problem is.
    highlight: function (element) {
      $(element).addClass("input-invalid");
    },
    unhighlight: function (element) {
      $(element).removeClass("input-invalid");
    },

    // Runs ONLY when every field passes. We build the table and return false so
    // the form never actually submits and the page never reloads.
    submitHandler: function () {
      var minCol = parseInt($("#minCol").val(), 10);
      var maxCol = parseInt($("#maxCol").val(), 10);
      var minRow = parseInt($("#minRow").val(), 10);
      var maxRow = parseInt($("#maxRow").val(), 10);
      buildTable(minCol, maxCol, minRow, maxRow);
      return false;
    }
  });


  /* -------------------------------------------------------------------------
     Cross-field "live" updates.
     Changing a minimum can make a previously-OK maximum wrong (and vice-versa).
     The plugin re-checks the field you are typing in, but not its partner, so
     here we re-validate the partner whenever a min/max box changes. We only do
     it when the partner already has something in it, to avoid nagging about a
     box the user has not touched yet.
     ------------------------------------------------------------------------- */
  linkPartner("#minCol", "#maxCol");
  linkPartner("#maxCol", "#minCol");
  linkPartner("#minRow", "#maxRow");
  linkPartner("#maxRow", "#minRow");
});


/*
  Whenever the user changes "typedSel", re-validate "partnerSel" so its message
  appears or disappears immediately.
*/
function linkPartner(typedSel, partnerSel) {
  $(typedSel).on("keyup change", function () {
    if ($.trim($(partnerSel).val()) !== "") {
      $(partnerSel).valid();
    }
  });
}


/*
  Builds the multiplication table and places it in the container on the page.
  (Unchanged in spirit from HW3 -- the data has already been validated by the
  plugin before we ever get here.)
*/
function buildTable(minCol, maxCol, minRow, maxRow) {
  var table = document.createElement("table");

  // ----- Build the top header row (inside <thead> for the sticky CSS) -----
  var thead = document.createElement("thead");
  var headerRow = document.createElement("tr");

  // The top-left corner cell. We put a "x" in it to show it is a times table.
  var corner = document.createElement("th");
  corner.textContent = "x";
  corner.className = "corner";
  headerRow.appendChild(corner);

  // One header cell for each column value (the multipliers across the top).
  for (var col = minCol; col <= maxCol; col++) {
    var topHeader = document.createElement("th");
    topHeader.textContent = col;
    headerRow.appendChild(topHeader);
  }
  thead.appendChild(headerRow);
  table.appendChild(thead);

  // ----- Build one row for each row value (inside <tbody>) -----
  var tbody = document.createElement("tbody");
  for (var row = minRow; row <= maxRow; row++) {
    var tableRow = document.createElement("tr");

    // The first cell in each row is the row value (the multiplicand on the left).
    var rowHeader = document.createElement("th");
    rowHeader.textContent = row;
    rowHeader.className = "row-header";
    tableRow.appendChild(rowHeader);

    // The rest of the cells are the products (row value times column value).
    for (var c = minCol; c <= maxCol; c++) {
      var cell = document.createElement("td");
      cell.textContent = row * c;
      tableRow.appendChild(cell);
    }
    tbody.appendChild(tableRow);
  }
  table.appendChild(tbody);

  // Put the finished table on the page, replacing any earlier table.
  var container = document.getElementById("tableContainer");
  container.innerHTML = "";
  container.appendChild(table);
}
