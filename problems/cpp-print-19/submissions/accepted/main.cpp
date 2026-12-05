#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

int main() {
    int n;
    cin >> n;
    cout << "   |";
    for (int j = 1; j <= n; j++) cout << setw(4) << j;
    cout << "\n---+" << string(4 * n, '-') << "\n";
    for (int i = 1; i <= n; i++) {
        cout << setw(2) << i << " |";
        for (int j = 1; j <= n; j++) cout << setw(4) << i * j;
        cout << "\n";
    }
    return 0;
}
