function invertColors()
{
    $('body').toggleClass('invert');
    Cookies.set('invert', $('body').hasClass('invert'));
}

$(document).ready(function() {
    $('h1').slabText({
            viewportBreakpoint :380,
            maxFontSize: 400,
    });

    if (Cookies.get('invert') === 'true')
    {
        $('body').addClass('invert');
    }

    $('.color-button').click(function(){
        invertColors();
    });
});
