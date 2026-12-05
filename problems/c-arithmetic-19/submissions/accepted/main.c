#include <stdio.h>

int main(void) {
    int y, mo, d;
    scanf("%d %d %d", &y, &mo, &d);
    if (mo < 3) {
        mo += 12;
        y -= 1;
    }
    int k = y % 100, j = y / 100;
    int h = (d + 13 * (mo + 1) / 5 + k + k / 4 + j / 4 + 5 * j) % 7;
    const char *names[7] = {"Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"};
    printf("%s\n", names[h]);
    return 0;
}
