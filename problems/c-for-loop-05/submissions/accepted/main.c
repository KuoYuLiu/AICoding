#include <stdio.h>

int main(void) {
    char w[64];
    int k;
    scanf("%63s %d", w, &k);
    for (int i = 0; i < k; i++) {
        if (i > 0) printf("-");
        printf("%s", w);
    }
    printf("\n");
    return 0;
}
