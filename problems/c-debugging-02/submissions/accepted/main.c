#include <stdio.h>

int main(void) {
    int x;
    scanf("%d", &x);
    if (x == 0) printf("zero\n");
    else if (x > 0) printf("positive\n");
    else printf("negative\n");
    return 0;
}
