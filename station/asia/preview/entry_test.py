"""Enter the full search view from the public country picker."""
def open_search(page, choose_language=True):
    page.locator('[data-act=go-all]').click()
    if choose_language:
        page.locator('[data-act=language]').click()
