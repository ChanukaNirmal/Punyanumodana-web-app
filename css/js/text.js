/** Exact Punyānumodana wording, identical to the Android ReceiptTextBuilder. */

export function buildReceiptText({ name, donation, female, manualParagraph }) {
  const safeName = String(name || "").trim();
  const safeDonation = String(donation || "").trim();
  const honorific = female ? "මහත්මියටත්" : "මහතාටත්";
  const possessive = female ? "එතුමියගේ" : "එතුමාගේ";
  const manual = String(manualParagraph || "").trim();

  let text = "මෙම උතුම් පින්කම උදෙසා " + safeDonation +
    " කින් දායක වූ " + safeName + " " + honorific + ", " + possessive +
    " පවුලේ සියලුම දෙනාටත් මෙම උතුම් කුසල කර්මයේ ආනිශංස අත්වේවා!" +
    "\n\n" +
    "මේ සාදුකාර දී අනුමෝදන් වන සියලු පින්කම්වල පුණ්‍යානුභාවයෙන් " +
    "සියලු දෙනාටම මෙලොව යහපතත්, පරලොව සුගතියත් උදා වේවා! " +
    "සියලු දුක් දොම්නස් දුරුවී, නිදුක් නිරෝගී සුවය, සිත් සැනසීම හා " +
    "සෞභාග්‍යය උදා වේවා!" +
    "\n\n" +
    "මේ උතුම් කුසලය නිවන් අවබෝධය පිණිසම හේතු වාසනා වේවා!" +
    "\n\n" +
    "සාධු! සාධු!! සාධු!!!";

  if (manual) text += "\n\n" + manual;
  return text;
}

export function donationExamples() {
  return [
    "මූල්‍යමය දායකත්වයක් නම් : රුපියල් 5000/=",
    "ද්‍රව්‍යමය දායකත්වයක් නම් : ගඩොල් 200",
    "ආධාර කිහිපයක් ලබා දෙනවානම්, රුපියල් 5000 කින් සහ ගඩොල් 200"
  ];
}