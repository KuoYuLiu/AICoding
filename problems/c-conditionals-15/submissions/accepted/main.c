#include <stdio.h>

int main(void) {
    char type;
    int minutes;
    scanf(" %c %d", &type, &minutes);
    int hours = (minutes + 59) / 60;
    if (type == 'C') printf("%d\n", hours * 30);
    else if (type == 'M') printf("%d\n", minutes > 0 ? 20 : 0);
    else if (type == 'B') printf("%d\n", hours * 60);
    else printf("error\n");
    return 0;
}
