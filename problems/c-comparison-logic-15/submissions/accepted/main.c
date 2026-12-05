#include <stdio.h>

int main(void) {
    int y, mo;
    scanf("%d %d", &y, &mo);
    int leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    int days;
    if (mo == 2) days = leap ? 29 : 28;
    else if (mo == 4 || mo == 6 || mo == 9 || mo == 11) days = 30;
    else days = 31;
    printf("%d\n", days);
    return 0;
}
