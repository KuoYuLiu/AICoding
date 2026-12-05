#include <stdio.h>

int main(void) {
    int y, mo, d;
    scanf("%d/%d/%d", &y, &mo, &d);
    printf("%02d-%02d-%04d\n", d, mo, y);
    return 0;
}
