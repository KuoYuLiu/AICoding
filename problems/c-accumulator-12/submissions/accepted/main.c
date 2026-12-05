#include <stdio.h>

int main(void) {
    int c, up = 0, low = 0, other = 0;
    while ((c = getchar()) != EOF && c != '\n') {
        if (c >= 'A' && c <= 'Z') up++;
        else if (c >= 'a' && c <= 'z') low++;
        else other++;
    }
    printf("%d %d %d\n", up, low, other);
    return 0;
}
