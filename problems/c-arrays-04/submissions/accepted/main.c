#include <stdio.h>

int main(void) {
    int t[7], hi = 0, lo = 0;
    for (int i = 0; i < 7; i++) scanf("%d", &t[i]);
    for (int i = 1; i < 7; i++) {
        if (t[i] > t[hi]) hi = i;
        if (t[i] < t[lo]) lo = i;
    }
    printf("%d %d\n", hi + 1, t[hi] - t[lo]);
    return 0;
}
