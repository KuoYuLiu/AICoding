#include <iostream>
using namespace std;

int main() {
    int x, pos = 0, neg = 0;
    while (cin >> x && x != 0) {
        if (x > 0) pos++;
        else neg++;
    }
    cout << pos << " " << neg << "\n";
    return 0;
}
