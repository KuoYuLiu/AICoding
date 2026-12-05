#include <stdio.h>

int main(void) {
    int n, s, a = 0, b = 0, c = 0, d = 0, f = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &s);
        if (s >= 90) a++;
        else if (s >= 80) b++;
        else if (s >= 70) c++;
        else if (s >= 60) d++;
        else f++;
    }
    printf("A %d\nB %d\nC %d\nD %d\nF %d\n", a, b, c, d, f);
    return 0;
}
