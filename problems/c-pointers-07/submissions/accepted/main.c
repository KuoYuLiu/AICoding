#include <stdio.h>

int myLen(const char *s) {
    const char *p = s;
    while (*p != '\0') p++;
    return (int)(p - s);
}

int main(void) {
    int n;
    char w[101];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%100s", w);
        printf("%d\n", myLen(w));
    }
    return 0;
}
