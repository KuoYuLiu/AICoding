#include <stdio.h>

int reverse(int n) {
    int r = 0;
    while (n > 0) {
        r = r * 10 + n % 10;
        n /= 10;
    }
    return r;
}

int isPal(int n) {
    return reverse(n) == n;
}

int main(void) {
    int a, b, count = 0, last = -1;
    scanf("%d %d", &a, &b);
    for (int x = a; x <= b; x++)
        if (isPal(x)) {
            count++;
            last = x;
        }
    if (count == 0) printf("none\n");
    else printf("%d\n%d\n", count, last);
    return 0;
}
