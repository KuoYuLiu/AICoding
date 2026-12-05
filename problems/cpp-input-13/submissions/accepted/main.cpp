#include <iostream>
using namespace std;

int main() {
    int h1, m1, h2, m2;
    char c;
    cin >> h1 >> c >> m1 >> h2 >> c >> m2;
    int diff = (h2 * 60 + m2) - (h1 * 60 + m1);
    cout << diff / 60 << " hours " << diff % 60 << " minutes\n";
    return 0;
}
