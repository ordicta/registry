#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 _S1 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    int i_0 = int(0);
    float h_0 = 0.0f;
    for(;;)
    {
        if(i_0 < int(3))
        {
        }
        else
        {
            break;
        }
        float a_0 = float(i_0) * 6.2831854820251465f / 3.0f + time_0 * 0.10000000149011612f;
        float d_0 = length(_S1 - float2(0.60000002384185791f)  * float2(cos(a_0), sin(a_0)));
        float h_1 = h_0 + sin(d_0 * 30.0f - time_0 * 4.0f) / (1.0f + d_0 * 4.0f);
        i_0 = i_0 + int(1);
        h_0 = h_1;
    }
    return float4(mix(float3(0.019999999552965164f, 0.10000000149011612f, 0.20000000298023224f), float3(0.40000000596046448f, 0.85000002384185791f, 1.0f), float3(saturate(h_0 * 0.5f + 0.5f)) ) + float3((pow(saturate(h_0), 4.0f) * 0.5f)) , 1.0f);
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
    float _S2 = pos_0.x;
    float _S3;
    if((u_1->flipY_0) > 0.5f)
    {
        _S3 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S3 = pos_0.y;
    }
    pixelOutput_0 _S4 = { shade_0(float2(_S2, _S3), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S4;
}

