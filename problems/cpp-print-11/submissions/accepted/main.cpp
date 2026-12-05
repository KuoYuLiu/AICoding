#include <iostream>
using namespace std;

int main() {
    char c;
    int n;
    cin >> c >> n;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) cout << (j > 0 ? " " : "") << c;
        cout << "\n";
    }
    return 0;
}
