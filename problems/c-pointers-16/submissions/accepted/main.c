#include <stdio.h>
#include <stdlib.h>

int *makeRange(int a, int b, int *len) {
    *len = b - a + 1;
    int *arr = malloc(sizeof(int) * (size_t)*len);
    if (arr == NULL) return NULL;
    for (int i = 0; i < *len; i++) arr[i] = a + i;
    return arr;
}

int main(void) {
    int q, a, b, len;
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%d %d", &a, &b);
        int *arr = makeRange(a, b, &len);
        if (arr == NULL) return 1;
        long long s = 0;
        for (int i = 0; i < len; i++) s += arr[i];
        printf("%lld %d\n", s, arr[len - 1]);
        free(arr);
    }
    return 0;
}
