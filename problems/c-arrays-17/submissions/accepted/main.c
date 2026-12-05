#include <stdio.h>

int main(void) {
    static char composite[1000001];
    int n, count = 0;
    scanf("%d", &n);
    for (int i = 2; (long long)i * i <= n; i++)
        if (!composite[i])
            for (int j = i * i; j <= n; j += i) composite[j] = 1;
    for (int i = 2; i <= n; i++)
        if (!composite[i]) count++;
    printf("%d\n", count);
    int seen = 0;
    for (int i = 2; i <= n; i++)
        if (!composite[i]) {
            seen++;
            if (seen > count - 5) printf(seen == 1 || seen == count - 4 ? "%d" : " %d", i);
        }
    printf("\n");
    return 0;
}
