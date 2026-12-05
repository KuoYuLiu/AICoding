#include <stdio.h>
#include <string.h>

struct Book {
    char title[41];
    int price;
};

int main(void) {
    struct Book b[50];
    int n, total = 0, cheap = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%40s %d", b[i].title, &b[i].price);
        total += b[i].price;
        if (b[i].price < b[cheap].price) cheap = i;
    }
    printf("%d\n%s\n", total, b[cheap].title);
    return 0;
}
