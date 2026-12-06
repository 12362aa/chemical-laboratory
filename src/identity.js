// An original chemical workbench illustration; scientific experiments live in
// their lesson modules. This masthead is decorative, not a reaction result.
export function chemistryHeroArt() {
  return `<div class="chemistry-studio" aria-hidden="true">
    <div class="studio-heading"><span>أدوات للفهم</span><span class="studio-code">CHEM / LAB</span></div>
    <div class="studio-elements"><span><small>26</small><b>Fe</b><i>حديد</i></span><span><small>29</small><b>Cu</b><i>نحاس</i></span><span><small>6</small><b>C</b><i>كربون</i></span></div>
    <svg viewBox="0 0 600 420" focusable="false">
      <defs>
        <linearGradient id="chem-head-glass" x1="0" x2="1"><stop stop-color="#a9b9d1" stop-opacity=".16"/><stop offset=".14" stop-color="#fff" stop-opacity=".8"/><stop offset=".27" stop-color="#d5e6f5" stop-opacity=".15"/><stop offset=".8" stop-color="#a3c3df" stop-opacity=".08"/><stop offset="1" stop-color="#7399be" stop-opacity=".35"/></linearGradient>
        <linearGradient id="chem-head-blue" x1="0" x2="1"><stop stop-color="#1a6eb1"/><stop offset=".5" stop-color="#52c6e5"/><stop offset="1" stop-color="#1b68a9"/></linearGradient>
        <linearGradient id="chem-head-purple" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b895ee" stop-opacity=".76"/><stop offset="1" stop-color="#6949b3"/></linearGradient>
        <linearGradient id="chem-head-amber" x1="0" x2="1"><stop stop-color="#d69227"/><stop offset=".5" stop-color="#f8ce69"/><stop offset="1" stop-color="#bb7123"/></linearGradient>
        <linearGradient id="chem-head-metal" x1="0" x2="1"><stop stop-color="#7c849c"/><stop offset=".4" stop-color="#d9dce4"/><stop offset=".65" stop-color="#a6aabc"/><stop offset="1" stop-color="#737a90"/></linearGradient>
        <filter id="chem-head-shadow"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <ellipse cx="286" cy="369" rx="246" ry="13" fill="#302751" opacity=".13" filter="url(#chem-head-shadow)"/>
      <path d="M27 366H565" stroke="#9b94af" stroke-width="2"/>
      <g class="head-molecule" opacity=".9"><path d="m321 54 38 31 41-19" fill="none" stroke="#b9b0d6" stroke-width="8"/><circle cx="321" cy="54" r="15" fill="#8d7ac2"/><circle cx="359" cy="85" r="22" fill="#ed826a"/><circle cx="400" cy="66" r="15" fill="#8d7ac2"/><circle cx="353" cy="77" r="5" fill="#ffd4bd" opacity=".8"/></g>
      <g stroke="#8191ac" stroke-width="2">
        <path d="M79 152v163q0 20 17 20t17-20V152" fill="url(#chem-head-glass)"/>
        <path d="M84 235v79q0 15 12 15t12-15v-79Z" fill="url(#chem-head-blue)" stroke="none"/>
        <ellipse cx="96" cy="235" rx="12" ry="3" fill="#6ed4ed" stroke="none"/>
        <path d="M142 152v163q0 20 17 20t17-20V152" fill="url(#chem-head-glass)"/>
        <path d="M147 205v109q0 15 12 15t12-15V205Z" fill="url(#chem-head-purple)" stroke="none"/>
        <ellipse cx="159" cy="205" rx="12" ry="3" fill="#c4a7f2" stroke="none"/>
        <path d="M205 152v163q0 20 17 20t17-20V152" fill="url(#chem-head-glass)"/>
        <path d="M210 251v63q0 15 12 15t12-15v-63Z" fill="url(#chem-head-amber)" stroke="none"/>
        <ellipse cx="222" cy="251" rx="12" ry="3" fill="#f9db8f" stroke="none"/>
        <path d="M75 152h42m21 0h42m21 0h42" stroke-linecap="round" stroke-width="4"/>
        <path d="M58 201h203v17H58Z" fill="#b59479" stroke="#9b7d65"/>
        <path d="M62 215v136m192-136v136" stroke="#9c7e66" stroke-width="9"/>
        <path d="M47 347h223v15H47Z" fill="#c5a78e" stroke="#9b7d65"/>
      </g>
      <g stroke="#8495b0" stroke-width="2">
        <path d="M438 73h33m-24 0v143l-64 112q-10 20 12 22h94q22-2 12-22l-63-112V73" fill="url(#chem-head-glass)"/>
        <path d="m406 297-20 34q-7 14 11 14h90q18-1 11-14l-20-34Z" fill="#ee8eab" fill-opacity=".68" stroke="none"/>
        <ellipse cx="442" cy="297" rx="36" ry="4" fill="#f2b4c8" stroke="none"/>
        <path d="M450 87v119m-43 120-5 8" stroke="#fff" stroke-opacity=".8" stroke-width="4"/>
      </g>
      <g><path d="M322 36v312" stroke="url(#chem-head-metal)" stroke-width="8"/><path d="M294 349h72l12 13h-95Z" fill="#6d748a"/><path d="M325 104h55" stroke="#747f99" stroke-width="6"/><path d="M378 45h18v178l-9 23-9-23Z" fill="url(#chem-head-glass)" stroke="#8191ac" stroke-width="2"/><path d="M382 118h10v103l-5 12-5-12Z" fill="#bfcdec" fill-opacity=".65"/><path d="M376 199h24m-13 0v-9" stroke="#887aaf" stroke-width="4"/><path d="M395 74h-9m9 20h-6m6 20h-9m9 20h-6m6 20h-9m9 20h-6" stroke="#8191ac" stroke-width="1.5"/></g>
      <path class="head-drop" d="M387 251q-8 11 0 15 8-4 0-15" fill="#b4c5ed"/>
    </svg>
    <div class="studio-footer"><span>لاحظ الدليل.</span><span>اربطه بالجسيمات.</span><span>فسّر بالمعادلة.</span></div>
  </div>`;
}
