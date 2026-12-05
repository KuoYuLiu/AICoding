#include <stdio.h>
#include <string.h>

int main(void) {
    char w[20];
    long long v = 0;
    scanf("%19s", w);
    for (int i = 0; w[i] != '\0'; i++) v = v * 10 + (w[i] - '0');
    printf("%lld\n%lld\n", v, v * 2);
    return 0;
}
