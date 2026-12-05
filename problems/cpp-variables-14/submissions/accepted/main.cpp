#include <iostream>
using namespace std;

int main() {
    int n, steps, total = 0;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> steps;
        int bonus = steps >= 10000 ? 50 : 10;
        total += bonus;
        cout << (i > 0 ? " " : "") << bonus;
    }
    cout << "\n" << total << "\n";
    return 0;
}
