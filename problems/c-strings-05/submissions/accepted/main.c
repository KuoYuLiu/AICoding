#include <stdio.h>
#include <string.h>

int main(void) {
    char w[101];
    scanf("%100s", w);
    int n = (int)strlen(w);
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        char t = w[i];
        w[i] = w[j];
        w[j] = t;
    }
    printf("%s\n", w);
    return 0;
}
