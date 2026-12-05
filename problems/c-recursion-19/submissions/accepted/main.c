#include <stdio.h>

const char *p;

long long expr(void);

long long factor(void) {
    if (*p == '(') {
        p++;
        long long v = expr();
        p++;
        return v;
    }
    long long v = 0;
    while (*p >= '0' && *p <= '9') v = v * 10 + (*p++ - '0');
    return v;
}

long long term(void) {
    long long v = factor();
    while (*p == '*' || *p == '/') {
        char op = *p++;
        long long r = factor();
        v = op == '*' ? v * r : v / r;
    }
    return v;
}

long long expr(void) {
    long long v = term();
    while (*p == '+' || *p == '-') {
        char op = *p++;
        long long r = term();
        v = op == '+' ? v + r : v - r;
    }
    return v;
}

int main(void) {
    char s[201];
    scanf("%200s", s);
    p = s;
    printf("%lld\n", expr());
    return 0;
}
