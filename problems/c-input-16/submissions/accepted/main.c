#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int a = 0, b = 0, c = 0, d = 0, f = 0;
    for (int i = 0; i < n; i++) {
        int s;
        scanf("%d", &s);
        if (s >= 90) a++;
        else if (s >= 80) b++;
        else if (s >= 70) c++;
        else if (s >= 60) d++;
        else f++;
    }
    printf("A:%d B:%d C:%d D:%d F:%d\n", a, b, c, d, f);
    return 0;
}
