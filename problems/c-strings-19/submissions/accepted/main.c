#include <stdio.h>
#include <string.h>

int main(void) {
    char s[1002], st[1002];
    int top = 0, ok = 1;
    scanf("%1001s", s);
    for (int i = 0; s[i] != '\0' && ok; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') st[top++] = c;
        else {
            char want = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (top == 0 || st[top - 1] != want) ok = 0;
            else top--;
        }
    }
    printf(ok && top == 0 ? "yes\n" : "no\n");
    return 0;
}
