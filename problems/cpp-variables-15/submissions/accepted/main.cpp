#include <iostream>
using namespace std;

int main() {
    int n, prev, x;
    cin >> n >> prev;
    int best = -1000000000;
    for (int i = 1; i < n; i++) {
        cin >> x;
        cout << (i > 1 ? " " : "") << x - prev;
        if (x - prev > best) best = x - prev;
        prev = x;
    }
    cout << "\n" << best << "\n";
    return 0;
}
