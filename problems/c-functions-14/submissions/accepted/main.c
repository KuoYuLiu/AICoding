#include <stdio.h>

void toBase(long long n, int b, char out[]) {
    const char *digits = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    char tmp[70];
    int k = 0;
    do {
        tmp[k++] = digits[n % b];
        n /= b;
    } while (n > 0);
    for (int i = 0; i < k; i++) out[i] = tmp[k - 1 - i];
    out[k] = '\0';
}

int main(void) {
    long long n;
    int b;
    char out[70];
    scanf("%lld %d", &n, &b);
    toBase(n, b, out);
    printf("%s\n", out);
    return 0;
}
