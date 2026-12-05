#include <stdio.h>

int main(void) {
    char name[64];
    scanf("%63s", name);
    printf("Hello, %s!\n", name);
    return 0;
}
