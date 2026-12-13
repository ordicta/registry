#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float2 rot_0(float2 p_0, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return float2(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

float stripes_0(float2 p_1, float a_1)
{
    float x_0 = rot_0(p_1, a_1).x * 40.0f;
    float w_0 = (fwidth((x_0)));
    return smoothstep(- w_0, w_0, sin(x_0 * 3.1415927410125732f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    return float4(mix(float3(0.05000000074505806f, 0.05000000074505806f, 0.079999998211860657f), float3(0.89999997615814209f, 0.85000002384185791f, 0.75f), float3((stripes_0(uv_0, 0.0f) * stripes_0(uv_0 + float2(sin(time_0 * 0.30000001192092896f) * 0.10000000149011612f, 0.0f), 0.05000000074505806f + 0.029999999329447746f * sin(time_0 * 0.20000000298023224f)))) ), 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_1;
    float flipY_0;
};

struct KernelContext_0
{
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S3 = pos_0.x;
    float _S4;
    if((u_1->flipY_0) > 0.5f)
    {
        _S4 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S4 = pos_0.y;
    }
    pixelOutput_0 _S5 = { shade_0(float2(_S3, _S4), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S5;
}

