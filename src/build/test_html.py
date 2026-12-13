import sys, json, re
from playwright.sync_api import sync_playwright
path = sys.argv[1]
s = open(path).read()
qs = json.loads(re.search(r"var QS = (.*?);\nvar LET", s, re.S).group(1))
n = len(qs)
def run(page, mode):
    page.goto("file://" + path); page.evaluate("localStorage.clear()"); page.reload()
    page.check("#agree"); page.click("#cont"); page.click("#begin")
    for i in range(n):
        if mode == "full": pick = qs[i]["correct"]
        elif mode == "half": pick = qs[i]["correct"] if i % 2 == 0 else (qs[i]["correct"] + 1) % 5
        else: pick = None
        if pick is not None: page.click(f'[data-opt="{pick}"]')
        if i < n - 1: page.click("#next")
    page.click("#sub2"); page.click("#confirmSubmit")
    big = page.inner_text(".big")
    return big
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={"width": 390, "height": 844})
    errs = []; page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    for m in ["full", "blank", "half"]: print(m, run(page, m))
    # retry on half run: answer missed correctly
    page.click("#retryBtn")
    while True:
        t = page.inner_text(".qnum"); qi = int(re.search(r"Question (\d+)", t).group(1)) - 1
        page.click(f'[data-ropt="{qs[qi]["correct"]}"]')
        if page.query_selector("#rtnext"): page.click("#rtnext")
        else: page.click("#rtdone"); break
    print("retry:", re.search(r"After retrying[^.]*\.", page.inner_text("#app")).group(0))
    page.screenshot(path=path + ".results.png", full_page=False)
    page.emulate_media(color_scheme="dark"); page.click("#revMiss"); page.screenshot(path=path + ".dark.png")
    print("errors", errs)
    b.close()
