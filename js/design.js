function invertColors()
{
    $('body').toggleClass('invert');
    Cookies.set('invert', $('body').hasClass('invert'));
}

$(document).ready(function() {
    $('h1').slabText({
            // Don't slabtext the headers if the viewport is under 380px
            "viewportBreakpoint":380
    });

    if (Cookies.get('invert') === 'true')
    {
        $('body').addClass('invert');
    }

    $('.color-button').click(function(){
        invertColors();
    });
});
