#include <stdio.h>
#include <string.h>

int main(void) {
    char w[101];
    scanf("%100s", w);
    for (int i = 0; w[i] != '\0'; i++) {
        if (i > 0) printf("-");
        printf("%c", w[i]);
    }
    printf("\n");
    return 0;
}
