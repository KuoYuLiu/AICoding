#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

string s;
size_t pos = 0;
long long expr();

long long factor() {
    if (s[pos] == '(') {
        pos++;
        long long v = expr();
        pos++;
        return v;
    }
    long long v = 0;
    while (pos < s.size() && isdigit(s[pos])) v = v * 10 + (s[pos++] - '0');
    return v;
}

long long term() {
    long long v = factor();
    while (pos < s.size() && (s[pos] == '*' || s[pos] == '/')) {
        char op = s[pos++];
        long long w = factor();
        v = op == '*' ? v * w : v / w;
    }
    return v;
}

long long expr() {
    long long v = term();
    while (pos < s.size() && (s[pos] == '+' || s[pos] == '-')) {
        char op = s[pos++];
        long long w = term();
        v = op == '+' ? v + w : v - w;
    }
    return v;
}

int main() {
    cin >> s;
    cout << expr() << "\n";
    return 0;
}
