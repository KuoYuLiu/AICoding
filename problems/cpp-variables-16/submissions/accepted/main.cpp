#include <iostream>
using namespace std;

int main() {
    int dist, night;
    cin >> dist >> night;
    int base = 85, extra = 0;
    if (dist > 1250) extra = (dist - 1250 + 199) / 200 * 5;
    int add = night == 1 ? 20 : 0;
    cout << base << " " << extra << " " << add << " " << base + extra + add << "\n";
    return 0;
}
