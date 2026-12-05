#include <stdio.h>
#include <string.h>

int main(void) {
    char w[101], out[210];
    int k = 0;
    scanf("%100s", w);
    int n = (int)strlen(w);
    for (int i = 0; i < n;) {
        int j = i;
        while (j < n && w[j] == w[i]) j++;
        k += sprintf(out + k, "%c%d", w[i], j - i);
        i = j;
    }
    printf("%s\n", k < n ? out : w);
    return 0;
}
