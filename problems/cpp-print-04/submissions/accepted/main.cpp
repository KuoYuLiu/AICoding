#include <iostream>
#include <string>
using namespace std;

int main() {
    string w;
    cin >> w;
    string border(w.size() + 4, '*');
    cout << border << "\n" << "* " << w << " *\n" << border << "\n";
    return 0;
}
