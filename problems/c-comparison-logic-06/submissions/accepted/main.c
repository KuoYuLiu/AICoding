#include <stdio.h>

int main(void) {
    char ch;
    scanf(" %c", &ch);
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) printf("letter\n");
    else if (ch >= '0' && ch <= '9') printf("digit\n");
    else printf("other\n");
    return 0;
}
