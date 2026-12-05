#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int t;
    cin >> t;
    cout << setfill('0') << setw(2) << t / 3600 << ":" << setw(2) << t / 60 % 60 << ":" << setw(2) << t % 60 << "\n";
    return 0;
}
