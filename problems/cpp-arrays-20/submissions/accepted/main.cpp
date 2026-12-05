#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, x, top = 0;
    cin >> n;
    vector<int> st(n);
    for (int i = 0; i < n; i++) {
        cin >> x;
        if (top > 0 && st[top - 1] == x) top--;
        else st[top++] = x;
    }
    if (top == 0) cout << "empty";
    for (int i = 0; i < top; i++) cout << st[i] << (i + 1 < top ? " " : "");
    cout << "\n";
    return 0;
}
