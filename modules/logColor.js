/**
 * Small explanation
 * @param {string} message - The text you want to log.
 * @param {string} color - The color you want the text or background to be.
 * @param {boolean} backgroundColor - false if you want the text to have color, true if you want the background to have color
 */
export default function logColor(message, color, backgroundColor = false) {
    let colorCode;
    switch (color) {
        case 'black':
            colorCode = 30;
            break;
        case 'red':
            colorCode = 31;
            break;
        case 'green':
            colorCode = 32;
            break;
        case 'yellow':
            colorCode = 33;
            break;
        case 'blue':
            colorCode = 34;
            break;
        case 'magenta':
            colorCode = 35;
            break;
        case 'cyan':
            colorCode = 36;
            break;
        case 'white':
            colorCode = 37;
            break;
        default:
            colorCode = 0;
            break;
    }

    if (colorCode === 0) {
        console.log(`${message}`);
        return;
    }
    colorCode = backgroundColor ? colorCode + 10 : colorCode;

    console.log(`\x1b[${colorCode}m ${message} \x1b[0m`);
}
